export const validatePhone = (phone: string): boolean => {
    // Enhanced regex to strictly match Tanzanian format 2557XXXXXXXX or 2556XXXXXXXX
    const phoneRegex = /^255[67]\d{8}$/;
    return phoneRegex.test(phone);
};

export const validateAmount = (amount: number): boolean => {
    return Number.isInteger(amount) && amount > 0;
};
