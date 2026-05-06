import { Encryption, EncryptionFactory } from '@/utils/cipher';
import JSEncrypt from 'jsencrypt';
import { useGlobSetting } from '@/hooks/setting';

const { publicKey } = useGlobSetting();

// 给参数加密，返回接口需要的密文，content、aesKey
export function usePwdEncrypt() {
  // 在数字和字母中生成随机字符串
  function generateRandomString(length: number) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * characters.length);
      result += characters.charAt(randomIndex);
    }
    return result;
  }
  // rsa 加密随机字符串
  function getEncryptRandomString(plainText: string) {
    const encryptor = new JSEncrypt();
    encryptor.setPublicKey(publicKey);
    return encryptor.encrypt(plainText) || '';
  }
  // aes 加密参数
  function getEncryptParams(plainText: string, key: string, mode: 'ECB' | 'CTR' = 'ECB') {
    const encryption: Encryption = EncryptionFactory.createAesEncryption({
      key,
      mode,
    });
    return encryption.encrypt(plainText);
  }
  // 获取加密信息
  function getEncryptString(plainText: string) {
    const randomString = generateRandomString(16);
    return {
      paramsString: getEncryptParams(plainText, randomString),
      randomString: getEncryptRandomString(randomString),
    };
  }

  return {
    getEncryptString,
    generateRandomString,
    getEncryptRandomString,
    getEncryptParams,
  };
}
