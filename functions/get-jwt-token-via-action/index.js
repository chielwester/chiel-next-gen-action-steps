const getJwtTokenViaAction = async ({ appUuid, appIdentifier, actionUuid, apiKey, debug = false, }) => {
    const url = `https://${appIdentifier}/api/runtime/${appUuid}`;
    const query = `mutation {
    action(id: "${actionUuid}", input: {apiKey: "${apiKey}"});
  }`;
    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json;charset=utf-8',
            accept: 'application/json',
        },
        body: JSON.stringify(query),
    };
    const response = await fetch(url, options);
    if (response.ok) {
        const responseJson = await response.json();
        return {
            response: responseJson.jwtToken,
        };
    }
    return {
        response: {},
    };
};
export default getJwtTokenViaAction;
