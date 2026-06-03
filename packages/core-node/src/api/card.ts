/**
 * 卡片管理 API（Node.js 实现）
 */

import { ICardAPI } from 'hikvision-api-lib';
import { IHttpClient } from 'hikvision-api-lib';
import { Card, BatchIssueCardDTO, CardQueryParams, CardUnbindDTO, BatchCardUnbindDTO, BatchCardLossDTO } from 'hikvision-api-lib';
import { PagedResult, BatchResult, BatchDetail } from 'hikvision-api-lib';

export class CardAPI implements ICardAPI {
  private http: IHttpClient;

  constructor(http: IHttpClient) {
    this.http = http;
  }

  /**
   * 批量开卡并绑定（开卡+绑定一体）
   */
  async batchIssue(data: BatchIssueCardDTO): Promise<BatchResult> {
    const startDate = data.startDate || new Date().toISOString().split('T')[0];
    const endDate = data.endDate || '2037-12-31';
    
    const payload = {
      startDate,
      endDate,
      cardList: data.cards.map(item => {
        const card: any = {
          cardNo: item.cardNo,
          personId: item.personId,
        };
        if (item.cardType !== undefined) card.cardType = item.cardType;
        if (item.orgIndexCode) card.orgIndexCode = item.orgIndexCode;
        if (item.expireTime) card.expireTime = item.expireTime;
        return card;
      }),
    };
    
    const response = await this.http.post<
      Array<{
        cardId: string;
        personId: string;
        orgIndexCode: string;
        cardNo: string;
      }>
    >('/artemis/api/cis/v1/card/bindings', payload);
    
    if (response.code === '0') {
      const resultList = response.data ?? [];
      return {
        success: resultList.length,
        failed: data.cards.length - resultList.length,
        details: resultList.map((item, idx) => ({
          index: idx,
          success: true,
          data: item,
        })),
      };
    }
    throw new Error(response.msg);
  }

  async batchIssueCards(data: BatchIssueCardDTO): Promise<BatchResult> {
    return this.batchIssue(data);
  }

  async list(params: CardQueryParams): Promise<PagedResult<Card>> {
    const response = await this.http.post<{
      total: number;
      list: Card[];
    }>('/artemis/api/resource/v1/card/cardList', params);
    
    if (response.code === '0') {
      const d = response.data;
      return {
        total: d?.total ?? 0,
        list: d?.list ?? [],
      };
    }
    throw new Error(response.msg);
  }

  async listCards(params: CardQueryParams): Promise<PagedResult<Card>> {
    return this.list(params);
  }

  async queryCards(params: CardQueryParams): Promise<PagedResult<Card>> {
    return this.list(params);
  }

  /**
   * 高级查询卡片接口（支持人员名称模糊搜索）
   * API: POST /artemis/api/irds/v1/card/advance/cardList
   */
  async queryCardsAdvance(params: { pageNo: number; pageSize: number; personName?: string; cardNo?: string; useStatus?: number }): Promise<PagedResult<Card>> {
    const response = await this.http.post<{
      total: number;
      pageNo: number;
      pageSize: number;
      list: Card[];
    }>('/artemis/api/irds/v1/card/advance/cardList', {
      pageNo: params.pageNo,
      pageSize: params.pageSize,
      personName: params.personName || undefined,
      cardNo: params.cardNo || undefined,
      useStatus: params.useStatus || undefined,
    });
    
    if (response.code === '0') {
      const d = response.data;
      return {
        total: d?.total ?? 0,
        list: d?.list ?? [],
      };
    }
    throw new Error(response.msg);
  }

  async get(cardNo: string): Promise<Card> {
    const response = await this.http.post<{ card: Card }>(
      '/artemis/api/resource/v1/card/cardDetail',
      { cardNo }
    );
    
    if (response.code === '0') {
      return response.data?.card ?? ({} as Card);
    }
    throw new Error(response.msg);
  }

  async getCardByCardNo(cardNo: string): Promise<Card> {
    return this.get(cardNo);
  }

  async unbind(data: CardUnbindDTO): Promise<void> {
    const response = await this.http.post(
      '/artemis/api/cis/v1/card/deletion',
      { cardNumber: data.cardNo, personId: data.personId }
    );
    
    if (response.code !== '0') {
      throw new Error(response.msg);
    }
  }

  async unbindCard(data: CardUnbindDTO): Promise<void> {
    return this.unbind(data);
  }

  async batchUnbind(data: BatchCardUnbindDTO): Promise<BatchResult> {
    const response = await this.http.post<{
      successCount: number;
      failedCount: number;
      details: BatchDetail[];
    }>('/artemis/api/cis/v1/card/batchUnbind', data);
    
    if (response.code === '0') {
      const d = response.data;
      return {
        success: d?.successCount ?? 0,
        failed: d?.failedCount ?? 0,
        details: d?.details ?? [],
      };
    }
    throw new Error(response.msg);
  }

  async batchUnbindCards(data: BatchCardUnbindDTO): Promise<BatchResult> {
    return this.batchUnbind(data);
  }

  async loss(data: BatchCardLossDTO): Promise<BatchResult> {
    const response = await this.http.post<{
      successCount: number;
      failedCount: number;
      details: BatchDetail[];
    }>('/artemis/api/cis/v1/card/loss/batch', data);
    
    if (response.code === '0') {
      const d = response.data;
      return {
        success: d?.successCount ?? 0,
        failed: d?.failedCount ?? 0,
        details: d?.details ?? [],
      };
    }
    throw new Error(response.msg);
  }

  async batchLossCards(data: BatchCardLossDTO): Promise<BatchResult> {
    return this.loss(data);
  }

  async unloss(data: BatchCardLossDTO): Promise<BatchResult> {
    const response = await this.http.post<{
      successCount: number;
      failedCount: number;
      details: BatchDetail[];
    }>('/artemis/api/cis/v1/card/unloss/batch', data);
    
    if (response.code === '0') {
      const d = response.data;
      return {
        success: d?.successCount ?? 0,
        failed: d?.failedCount ?? 0,
        details: d?.details ?? [],
      };
    }
    throw new Error(response.msg);
  }

  async batchUnlossCards(data: BatchCardLossDTO): Promise<BatchResult> {
    return this.unloss(data);
  }

  async generateCardQrCode(cardNo: string): Promise<string> {
    const response = await this.http.post<{ qrCodeUrl: string }>(
      '/artemis/api/cis/v1/card/qrcode/generate',
      { cardNo }
    );
    
    if (response.code === '0') {
      return response.data?.qrCodeUrl ?? '';
    }
    throw new Error(response.msg);
  }

  async syncIncrement(startTime: string, endTime: string): Promise<{
    added: Card[];
    modified: Card[];
    deleted: string[];
  }> {
    return this.syncCardsIncrement(startTime, endTime);
  }

  async syncCardsIncrement(startTime: string, endTime: string): Promise<{
    added: Card[];
    modified: Card[];
    deleted: string[];
  }> {
    const response = await this.http.post<{
      addedCards: Card[];
      modifiedCards: Card[];
      deletedCardNos: string[];
    }>('/artemis/api/resource/v2/card/cardIncrement', {
      startTime,
      endTime,
    });
    
    if (response.code === '0') {
      const d = response.data;
      return {
        added: d?.addedCards ?? [],
        modified: d?.modifiedCards ?? [],
        deleted: d?.deletedCardNos ?? [],
      };
    }
    throw new Error(response.msg);
  }

  async queryPersonByName(personName: string): Promise<{ personId: string; personName: string; orgIndexCode?: string }[]> {
    const response = await this.http.post<{
      total: number;
      list: { personId: string; personName: string; orgIndexCode?: string }[];
    }>('/artemis/api/resource/v1/person/advance/personList', {
      personName,
      pageNo: 1,
      pageSize: 50,
    });
    
    if (response.code === '0') {
      return response.data?.list ?? [];
    }
    return [];
  }
}