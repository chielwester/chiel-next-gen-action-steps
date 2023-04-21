import RemoteBBModel from '../../modules/BettyBlocks/RemoteBBModel';
const remoteBbModelGetAll = async ({ name, params, token, appUuid, appIdentifier, debug = false, }) => {
    const tables = name.match(/[A-Z][a-z]+|[A-Z]+(?![a-z])/g);
    const targetName = tables[0] ? `all${tables.join('')}` : name;
    const remoteModel = new RemoteBBModel(targetName, params, appUuid, appIdentifier, debug, token);
    const response = await remoteModel.getAll();
    let results = [];
    if (typeof response.result === 'string') {
        throw new Error(response.result);
    }
    if (typeof response.result === 'object') {
        if (response.result.errors) {
            throw new Error(response.result.errors[0].message);
        }
        if (response.result.data &&
            response.result.data[targetName] &&
            response.result.data[targetName].results) {
            results = response.result.data[targetName].results || [];
        }
    }
    console.log('BLAAT');
    return {
        response: {
            results,
            totalCount: response.result.data
                ? response.result.data[targetName].totalCount
                : 0,
        },
    };
};
export default remoteBbModelGetAll;
