const verifySaml = async ({
  issuer,
  samlResponse,
  certificate,
  azureFunctionsKey,
}) => {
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
};

export default verifySaml;
