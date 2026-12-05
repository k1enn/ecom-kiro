const vnd = new Intl.NumberFormat('vi-VN')

export const formatMoney = (amount: number) => `${vnd.format(amount)} ₫`
