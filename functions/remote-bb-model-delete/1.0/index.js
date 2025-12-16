const remoteBbModelDelete = async ({
  name,
  params,
  appIdentifier,
  appUuid,
  actionUuid,
  token,
  debug,
}) => {
  const url = `https://${appIdentifier}/api/runtime/${appUuid}`;

  const id = params.conditions[0].value;
  const body = {
    query: `mutation {
              action(id: "${actionUuid}", input: $input)
            }`,
    variables: {
      input: {
        name,
        id,
      },
    },
  };

  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json;charset=utf-8',
      accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  };

  const response = await fetch(url, options);
  if (response.ok) {
    const responseJson = await response.json();

    if (debug) {
      console.log('RESPONSE', responseJson);
      console.log('action', responseJson.data.action);
    }

    return {
      response: responseJson.data.action.results,
    };
  }
  const err = await response.text();
  console.log('err', err);
  return {
    response: {},
  };
};

export default remoteBbModelDelete;
