const productValidators = require('./productValidators');
const { cartValidators, orderValidators } = require('./cartOrderValidators');
const userValidators = require('./userValidators');

module.exports = {
  productValidators,
  cartValidators,
  orderValidators,
  userValidators
};