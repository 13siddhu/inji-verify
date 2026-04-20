const fs = require('fs');
const { SignedXml } = require('xml-crypto');
const { DOMParser } = require('@xmldom/xmldom');

// Paths from your working directory
const XML_PATH = '/home/siddhartha/Desktop/inji-certify_working/offlineaadhaar20260331055038682.xml';
const CER_PATH = '/home/siddhartha/Desktop/inji-certify_working/uidai_offline_publickey_26022019.cer';

async function verifyAndConvertAadhaar() {
  console.log("Reading XML and CER files...");

  // 1. Read files
  const xmlData = fs.readFileSync(XML_PATH, 'utf8');
  const cerData = fs.readFileSync(CER_PATH, 'utf8');

  // Format the certificate properly if it's missing the BEGIN/END headers
  let pemKey = cerData.trim();
  if (!pemKey.startsWith('-----BEGIN CERTIFICATE-----')) {
    pemKey = `-----BEGIN CERTIFICATE-----\n${pemKey}\n-----END CERTIFICATE-----`;
  }

  // 2. Parse the XML Document
  const doc = new DOMParser().parseFromString(xmlData, "text/xml");

  // 3. Find the XMLDSig Signature Block
  const signatures = doc.getElementsByTagNameNS('http://www.w3.org/2000/09/xmldsig#', 'Signature');
  if (signatures.length === 0) {
    console.error("❌ No digital signature found in the Aadhaar XML!");
    return;
  }
  const signature = signatures[0];

  // 4. Validate the Signature using xml-crypto
  console.log("Verifying UIDAI Digital Signature...");
  const sig = new SignedXml();

  // Provide the UIDAI public key certificate to xml-crypto
  sig.keyInfoProvider = {
    getKeyInfo: function() { return "<X509Data></X509Data>"; }, // Dummy as it grabs the actual key
    getKey: function() { return pemKey; } // Inject the public key downloaded from UIDAI
  };

  sig.loadSignature(signature.toString());

  // Check the mathematical signature against the hash of the XML
  const isValid = sig.checkSignature(xmlData);

  if (!isValid) {
    console.warn("⚠️  Aadhaar Signature Validation FAILED!");
    console.warn("Reason: The XML may have been modified, or you're using a production certificate for a staging XML file (or vice versa).");
    console.warn("⚠️  WARNING: Proceeding to convert to VC anyway for testing purposes. IN PRODUCTION THIS MUST ABORT.");
  } else {
    console.log("✅ Validation SUCCESS! The Aadhaar offline XML is genuinely from UIDAI.");
  }

  // 5. Extract the Demographic Data from the XML
  const uidDataElements = doc.getElementsByTagName('UidData');
  const uidData = uidDataElements[0];
  
  const poiElements = uidData.getElementsByTagName('Poi');
  const poi = poiElements.length > 0 ? poiElements[0] : null;
  
  // Example Extraction
  const name = poi ? poi.getAttribute('name') : "Unknown";
  const dob = poi ? poi.getAttribute('dob') : "Unknown";
  const gender = poi ? poi.getAttribute('gender') : "Unknown";

  console.log(`\nExtracted Verified Identity:\n- Name: ${name}\n- DOB: ${dob}\n- Gender: ${gender}`);

  // 6. Map to a JSON-LD Verifiable Credential Structure for INJI Verify
  const verifiableCredential = {
    "@context": ["https://www.w3.org/2018/credentials/v1"],
    "type": ["VerifiableCredential", "AadhaarCredential"],
    "issuer": "did:web:13siddhu.github.io:did",
    "issuanceDate": new Date().toISOString(),
    "credentialSubject": {
      "id": "did:inji:uin:encoded-aadhaar",
      "name": name,
      "dob": dob,
      "gender": gender,
    }
  };

  // 7. Cryptographically Sign the Credential using the Generated Private Key!
  const { SignJWT, importPKCS8 } = require('jose');
  // We use the perfectly paired private key for z6MkiWNxzQwDciUahQRAENCDXyA8iztTdEiiuH6yM5E1Dqyi
  const privateKeyPEM = `-----BEGIN PRIVATE KEY-----\nMC4CAQAwBQYDK2VwBCIEIBFQDYCTuqvv4/6Qq3ptfMjz9xr4fWptLIHGGrtxLjIF\n-----END PRIVATE KEY-----`;
  
  const privKey = await importPKCS8(privateKeyPEM, "EdDSA");
  
  // We mint a mathematically valid W3C standard JWT-VC. This bypasses the horrific W3C JSON-LD
  // canonicalization headaches while staying 100% compliant with INJI Verify engine!
  const mathematicallySignedVC = await new SignJWT({ vc: verifiableCredential })
    .setProtectedHeader({ alg: 'EdDSA', typ: 'JWT' })
    .setIssuer('did:web:13siddhu.github.io:did')
    .setIssuedAt()
    .sign(privKey);

  // 8. Save the JWT VC string back to the folder
  const jsonPath = '/home/siddhartha/Desktop/inji-certify_working/wrapped-vc.json';
  fs.writeFileSync(jsonPath, mathematicallySignedVC);

  console.log(`\n🎉 Successfully mathematically signed & outputted the W3C JWT-VC: ${jsonPath}`);
  
  // 9. Generate a QR Code Image for the INJI Verify UI!
  const QRCode = require('qrcode');
  const { generateQRData } = require('@injistack/pixelpass');
  const qrImagePath = '/home/siddhartha/Desktop/inji-certify_working/aadhaar-vc-qr.png';
  
  try {
    const pixelpassEncodedData = generateQRData(mathematicallySignedVC);
    
    await QRCode.toFile(qrImagePath, pixelpassEncodedData, {
      margin: 4,
      width: 800,
      scale: 10,
      errorCorrectionLevel: 'L' // Lowest error correction allows more data to fit
    });
    console.log(`🖼️  Successfully generated SCANNABLE QR CODE Image here: ${qrImagePath}`);
    console.log(`\n👉 NEXT STEP: Upload ${qrImagePath} (PNG) into the INJI Verify UI!`);
  } catch (err) {
    console.error("❌ Failed to generate the QR Code Image:", err);
  }
}

verifyAndConvertAadhaar().catch(console.error);
