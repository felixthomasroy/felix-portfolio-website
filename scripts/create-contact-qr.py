from pathlib import Path
import cv2

payload = "mailto:felixthomasroy123@gmail.com?subject=Portfolio%20connection"
params = cv2.QRCodeEncoder_Params()
params.correction_level = cv2.QRCODE_ENCODER_CORRECT_LEVEL_M
params.mode = cv2.QRCODE_ENCODER_MODE_BYTE
qr = cv2.QRCodeEncoder_create(params).encode(payload)
qr = cv2.copyMakeBorder(qr, 32, 32, 32, 32, cv2.BORDER_CONSTANT, value=255)
qr = cv2.resize(qr, (800, 800), interpolation=cv2.INTER_NEAREST)
Path("assets").mkdir(exist_ok=True)
cv2.imwrite("assets/contact-qr.png", qr)
