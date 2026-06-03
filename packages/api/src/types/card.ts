/**
 * 卡片相关类型定义
 */

import { PaginationParams, PagedResult, BatchResult } from './common';

// 卡片实体
export interface Card {
  cardId: string;
  cardNo: string;
  personId?: string;
  personName?: string;
  orgIndexCode?: string;
  cardType: string;
  status: 'normal' | 'loss' | 'cancel' | 'freeze';
  issueTime?: string;
  expireTime?: string;
}

// 卡片项（用于批量绑定）
export interface CardIssueItem {
  cardNo: string;
  personId: string;
  orgIndexCode?: string;
  cardType?: number;
  expireTime?: string;
}

// 批量绑定参数
export interface BatchIssueCardDTO {
  startDate: string;
  endDate: string;
  cards: CardIssueItem[];
}

// 卡片查询参数
export interface CardQueryParams extends PaginationParams {
  cardNo?: string;
  personId?: string;
  personName?: string;
  status?: string;
  cardType?: string;
}

// 卡片退卡参数
export interface CardUnbindDTO {
  cardNo: string;
  personId: string;
}

// 批量退卡参数
export interface BatchCardUnbindDTO {
  cards: { cardNo: string; personId: string }[];
}

// 卡片挂失/解挂参数
export interface CardLossDTO {
  cardNo: string;
}

export interface BatchCardLossDTO {
  cards: { cardNo: string }[];
}

// ICardAPI 接口
export interface ICardAPI {
  // 开卡/退卡
  batchIssue(data: BatchIssueCardDTO): Promise<BatchResult>;
  unbind(data: CardUnbindDTO): Promise<void>;
  batchUnbind(data: BatchCardUnbindDTO): Promise<BatchResult>;
  
  // 卡片状态
  loss(data: BatchCardLossDTO): Promise<BatchResult>;
  unloss(data: BatchCardLossDTO): Promise<BatchResult>;
  
  // 查询
  list(params: CardQueryParams): Promise<PagedResult<Card>>;
  get(cardNo: string): Promise<Card>;
  queryCardsAdvance(params: { pageNo: number; pageSize: number; personName?: string; cardNo?: string; useStatus?: number }): Promise<PagedResult<Card>>;
  
  // 增量同步
  syncIncrement(startTime: string, endTime: string): Promise<{
    added: Card[];
    modified: Card[];
    deleted: string[];
  }>;
}