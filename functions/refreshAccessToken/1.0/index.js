const refreshAccessToken = async ({
  tokenEndpoint,
  clientId,
  clientSecret,
  redirectUri,
  refreshToken,
}) => {
  const formBody = Object.entries({
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  }).map(
    ([property, value]) =>
      encodeURIComponent(property) + '=' + encodeURIComponent(value),
  );

  const accessTokenResponse = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formBody.join('&'),
  });

  if (!accessTokenResponse.ok) {
    throw new Error(await accessTokenResponse.text());
  }

  const accessToken = await accessTokenResponse.json();

  return {
    accessToken: accessToken.access_token,
    refreshToken: accessToken.refresh_token,
  };
};

export default refreshAccessToken;
