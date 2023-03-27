const getImanageToken = async ({
  tokenUrl,
  clientId,
  clientSecret,
  username,
  password,
}) => {
  const body = Object.entries({
    client_id: clientId,
    client_secret: clientSecret,
    username,
    password,
    grant_type: 'password',
  }).map(
    ([property, value]) =>
      encodeURIComponent(property) + '=' + encodeURIComponent(value),
  );

  const response = await fetch(tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.join('&'),
  });

  const token = await response.json();

  return {
    accessToken: token.access_token,
    refreshToken: token.refresh_token,
  };
};

export default getImanageToken;
