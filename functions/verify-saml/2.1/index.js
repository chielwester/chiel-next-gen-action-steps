const verifySaml = async ({
  issuer,
  samlResponse,
  certificate,
  azureFunctionsKey,
  encryptedAssertion,
  privateKey,
  privateKeyPassword,
  messageSigningOrder,
  assertionSigned,
}) => {
  if (encryptedAssertion || assertionSigned) {
    const requestBody = {
      cert: certificate,
      issuer,
      samlresponse: samlResponse,
      messageSigningOrder,
      encryptPrivateKey: privateKey,
      encryptPrivateKeyPass: privateKeyPassword,
    };

    if (assertionSigned) {
      requestBody.assertionNotEncrypted = true;
    }

    const requestOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-functions-key': azureFunctionsKey,
      },
      body: JSON.stringify(requestBody),
    };

    const response = await fetch(
      'https://bettyblocks-verifysaml.azurewebsites.net/api/verifyencryptedsaml',
      requestOptions,
    );

    const result = response.ok ? await response.json() : {};
    let profile = {};
    if (response.ok) {
      const attributes = result.extract.attributes;
      profile = { ...attributes, nameID: result.extract.nameID };
    }

    return {
      result: { profile },
      verificationResult: response.ok,
      nameID: response.ok ? result.extract.nameID : '',
    };
  } else {
    const requestOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-functions-key': azureFunctionsKey,
      },
      body: JSON.stringify({
        cert: certificate,
        issuer,
        samlresponse: samlResponse,
      }),
    };

    const response = await fetch(
      'https://bettyblocks-verifysaml.azurewebsites.net/api/verifysaml',
      requestOptions,
    );

    const statusCode = response.statusCode;

    const result = response.ok ? await response.json() : {};

    return {
      result,
      verificationResult: response.ok,
      nameID: response.ok ? result.profile.nameID : '',
    };
  }
};

export default verifySaml;
