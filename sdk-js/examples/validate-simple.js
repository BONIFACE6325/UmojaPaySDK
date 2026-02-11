const validatePhone = (phone) => {
    const phoneRegex = /^255[67]\d{8}$/;
    return phoneRegex.test(phone);
};

const validateAmount = (amount) => {
    return Number.isInteger(amount) && amount > 0;
};

console.log('Testing Validators:');
console.log('255712345678 (Valid):', validatePhone('255712345678'));
console.log('0712345678 (Invalid):', validatePhone('0712345678'));
console.log('255612345678 (Valid):', validatePhone('255612345678'));
console.log('5000 (Valid Amount):', validateAmount(5000));
console.log('-100 (Invalid Amount):', validateAmount(-100));
console.log('10.5 (Invalid Amount):', validateAmount(10.5));
