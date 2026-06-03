/**
 * 统一输入验证工具
 * 提供常用验证规则
 */

/**
 * 验证手机号（中国大陆）
 */
export function validatePhone(phone: string): { valid: boolean; message?: string } {
  if (!phone) {
    return { valid: true }; // 可选字段
  }
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    return { valid: false, message: '请输入有效的手机号（11位数字，以1开头）' };
  }
  return { valid: true };
}

/**
 * 验证身份证号（中国大陆）
 */
export function validateIdCard(idCard: string): { valid: boolean; message?: string } {
  if (!idCard) {
    return { valid: true }; // 可选字段
  }
  if (!/^\d{17}[\dXx]$/.test(idCard)) {
    return { valid: false, message: '请输入有效的身份证号（18位）' };
  }

  // 校验位验证
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const checkCodes = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'];
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    sum += parseInt(idCard[i]) * weights[i];
  }
  const checkCode = checkCodes[sum % 11];
  if (idCard[17].toUpperCase() !== checkCode) {
    return { valid: false, message: '身份证号校验位错误' };
  }
  return { valid: true };
}

/**
 * 验证车牌号（中国大陆）
 */
export function validatePlateNo(plateNo: string): { valid: boolean; message?: string } {
  if (!plateNo) {
    return { valid: true }; // 可选字段
  }
  // 普通车牌：省+城市字母+5位数字/字母
  const pattern = /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-Z][A-Z0-9]{4,5}[A-Z0-9挂学警港澳]$/;
  // 新能源车牌
  const newEnergyPattern = /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][DF]$[A-Z0-9]{5}$/;

  if (!pattern.test(plateNo) && !newEnergyPattern.test(plateNo)) {
    return { valid: false, message: '请输入有效的车牌号（如：京A12345）' };
  }
  return { valid: true };
}

/**
 * 验证邮箱
 */
export function validateEmail(email: string): { valid: boolean; message?: string } {
  if (!email) {
    return { valid: true }; // 可选字段
  }
  if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
    return { valid: false, message: '请输入有效的邮箱地址' };
  }
  return { valid: true };
}

/**
 * 验证卡号
 */
export function validateCardNo(cardNo: string): { valid: boolean; message?: string } {
  if (!cardNo) {
    return { valid: false, message: '卡号不能为空' };
  }
  if (!/^\d{6,20}$/.test(cardNo)) {
    return { valid: false, message: '卡号长度应为6-20位数字' };
  }
  return { valid: true };
}

/**
 * 验证必填字段
 */
export function validateRequired(value: any, fieldName: string): { valid: boolean; message?: string } {
  if (value === undefined || value === null || value === '') {
    return { valid: false, message: `${fieldName}不能为空` };
  }
  return { valid: true };
}

/**
 * 验证姓名
 */
export function validatePersonName(name: string): { valid: boolean; message?: string } {
  if (!name) {
    return { valid: false, message: '姓名不能为空' };
  }
  if (name.length < 2) {
    return { valid: false, message: '姓名长度不能少于2个字符' };
  }
  if (name.length > 50) {
    return { valid: false, message: '姓名长度不能超过50个字符' };
  }
  return { valid: true };
}

/**
 * 验证组织代码
 */
export function validateOrgCode(orgCode: string): { valid: boolean; message?: string } {
  if (!orgCode) {
    return { valid: false, message: '组织ID不能为空' };
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(orgCode)) {
    return { valid: false, message: '组织ID格式不正确' };
  }
  return { valid: true };
}

/**
 * 批量验证对象
 */
export function validateObject(
  obj: Record<string, any>,
  rules: Record<string, (value: any) => { valid: boolean; message?: string }>
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  for (const [field, validator] of Object.entries(rules)) {
    const result = validator(obj[field]);
    if (!result.valid) {
      errors[field] = result.message || `${field} validation failed`;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}