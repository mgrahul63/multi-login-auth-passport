import UserModel from "../models/user-model.js";

export const userCreate = async (userData) => {
  if (!userData.email) {
    return null;
  }

  const user = await UserModel.create(userData);
  return user;
};
