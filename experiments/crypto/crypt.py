from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import padding, rsa


class Crypto:
    def __init__(self):
        pass

    def genKey(self):
        self.__private_key = rsa.generate_private_key(
        public_exponent=65537,
        key_size=2048,
    )
        self.__public_key = self.__private_key.public_key()
        return self.__private_key,self.__public_key

    def saveKey(self):
        pass
    def encrypt(self,message):
        self.__chiffre = self.__public_key.encrypt(
    message,
    padding.OAEP(
        mgf=padding.MGF1(algorithm=hashes.SHA256()),
        algorithm=hashes.SHA256(),
        label=None,
    ),
)
    def decrypt(self):
        return self.__private_key.decrypt(
    self.__chiffre,
    padding.OAEP(
        mgf=padding.MGF1(algorithm=hashes.SHA256()),
        algorithm=hashes.SHA256(),
        label=None,
    ),
)
