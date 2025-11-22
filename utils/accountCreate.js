import AccountModel from "../models/account-model.js";

export const accountCreate = async (userData) => {
  if (!userData.userId) {
    return null;
  }
  const account = await AccountModel.create(userData);
  return account;
};
