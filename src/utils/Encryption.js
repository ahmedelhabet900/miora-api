import CryptoJS from "crypto-js";

const getKey = () => {
  if (!process.env.NOTES_SECRET) {
    throw new Error("NOTES_SECRET is missing");
  }
  return process.env.NOTES_SECRET;
};

export const encryptText = (text) =>
  CryptoJS.AES.encrypt(text, getKey()).toString();

export const decryptText = (cipher) =>
  CryptoJS.AES.decrypt(cipher, getKey()).toString(CryptoJS.enc.Utf8);