/**
 * 卡片业务服务（平台无关）
 */

import { ICardAPI, Card, BatchIssueCardDTO, CardQueryParams, CardUnbindDTO, BatchCardUnbindDTO, BatchCardLossDTO } from 'hikvision-api-lib';
import { PagedResult, BatchResult } from 'hikvision-api-lib';

export class CardService {
  private cardAPI: ICardAPI;

  constructor(cardAPI: ICardAPI) {
    this.cardAPI = cardAPI;
  }

  /**
   * 开卡并绑定（开卡+绑定一体，别名）
   */
  async bind(data: BatchIssueCardDTO): Promise<BatchResult> {
    return this.batchIssue(data.cards);
  }

  /**
   * 批量开卡
   */
  async batchIssue(cards: { cardNo: string; personId: string }[]): Promise<BatchResult> {
    const data: BatchIssueCardDTO = {
      startDate: new Date().toISOString().split('T')[0],
      endDate: '2037-12-31',
      cards,
    };
    return this.cardAPI.batchIssue(data);
  }

  /**
   * 退卡
   */
  async unbind(cardNo: string, personId: string): Promise<void> {
    const data: CardUnbindDTO = { cardNo, personId };
    return this.cardAPI.unbind(data);
  }

  /**
   * 批量退卡
   */
  async batchUnbind(cardNos: { cardNo: string; personId: string }[]): Promise<BatchResult> {
    const data: BatchCardUnbindDTO = { cards: cardNos };
    return this.cardAPI.batchUnbind(data);
  }

  /**
   * 挂失（单个）
   */
  async loss(cardNo: string): Promise<void> {
    const data: BatchCardLossDTO = { cards: [{ cardNo }] };
    await this.cardAPI.loss(data);
  }

  /**
   * 批量挂失
   */
  async batchLoss(cardNos: string[]): Promise<BatchResult> {
    const data: BatchCardLossDTO = { cards: cardNos.map(cardNo => ({ cardNo })) };
    return this.cardAPI.loss(data);
  }

  /**
   * 解挂（单个）
   */
  async unloss(cardNo: string): Promise<void> {
    const data: BatchCardLossDTO = { cards: [{ cardNo }] };
    await this.cardAPI.unloss(data);
  }

  /**
   * 批量解挂
   */
  async batchUnloss(cardNos: string[]): Promise<BatchResult> {
    const data: BatchCardLossDTO = { cards: cardNos.map(cardNo => ({ cardNo })) };
    return this.cardAPI.unloss(data);
  }

  /**
   * 查询卡片列表
   */
  async list(params: { pageNo: number; pageSize: number; cardNo?: string; personId?: string; personName?: string; cardType?: string; status?: string }): Promise<PagedResult<Card>> {
    return this.cardAPI.list(params as CardQueryParams);
  }

  /**
   * 获取卡片详情
   */
  async getByNo(cardNo: string): Promise<Card> {
    return this.cardAPI.get(cardNo);
  }

  /**
   * 获取卡片详情（别名）
   */
  async get(cardNo: string): Promise<Card> {
    return this.getByNo(cardNo);
  }

  /**
   * 增量同步卡片数据
   */
  async syncIncrement(startTime: string, endTime: string): Promise<{
    added: Card[];
    modified: Card[];
    deleted: string[];
  }> {
    return this.cardAPI.syncIncrement(startTime, endTime);
  }
  /**
   * 使用高级查询接口查询卡片列表（支持人员名称搜索）
   */
  async listAdvance(params: { pageNo: number; pageSize: number; personName?: string; cardNo?: string; useStatus?: number }): Promise<PagedResult<Card>> {
    return this.cardAPI.queryCardsAdvance(params);
  }
}
