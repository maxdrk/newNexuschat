from crypt import Crypto


crypt = Crypto()

crypt.genKey()

message =crypt.encrypt("bah vasy chiffre moi si tu l'oses")
print(message)