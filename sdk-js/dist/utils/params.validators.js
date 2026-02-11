"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateAmount = exports.validatePhone = void 0;
const validatePhone = (phone) => {
    // Enhanced regex to strictly match Tanzanian format 2557XXXXXXXX or 2556XXXXXXXX
    const phoneRegex = /^255[67]\d{8}$/;
    return phoneRegex.test(phone);
};
exports.validatePhone = validatePhone;
const validateAmount = (amount) => {
    return Number.isInteger(amount) && amount > 0;
};
exports.validateAmount = validateAmount;
