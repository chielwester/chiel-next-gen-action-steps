// import { gql as gqltag } from 'graphql-tag';
const getJwtTokenViaAction = async ({ appUuid, appIdentifier, actionUuid, apiKey, debug = false, }) => {
    const url = `https://${appIdentifier}/api/runtime/${appUuid}`;
    const body = {
        query: `mutation {
    action(id: "${actionUuid}", input: $input)
  }`,
        variables: {
            input: { apiKey },
        },
    };
    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json;charset=utf-8',
            accept: 'application/json',
        },
        body: JSON.stringify(body),
    };
    const response = await fetch(url, options);
    if (response.ok) {
        const responseJson = await response.json();
        return {
            response: responseJson.data.action.results.jwtToken,
        };
    }
    const err = await response.text();
    console.log('err', err);
    return {
        response: {},
    };
};
export default getJwtTokenViaAction;
