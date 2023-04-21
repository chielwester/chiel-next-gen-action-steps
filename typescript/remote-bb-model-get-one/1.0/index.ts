import RemoteBBModel from '../../modules/BettyBlocks/RemoteBBModel';

const remoteBbModelGetOne = async ({
  name,
  params,
  token,
  appUuid,
  appIdentifier,
  debug = false,
}): Promise<object> => {
  const tables = name.match(/[A-Z][a-z]+|[A-Z]+(?![a-z])/g);
  const targetName = tables[0] ? `one${tables.join('')}` : name;

  const remoteModel = new RemoteBBModel(
    targetName,
    params,
    appUuid,
    appIdentifier,
    debug,
    token,
  );
  const response = await remoteModel.getOne();
  let result: object = {};
  if (typeof response.result === 'string') {
    throw new Error(response.result);
  }
  if (typeof response.result === 'object') {
    if (response.result.errors) {
      throw new Error(response.result.errors[0].message);
    }
    if (response.result.data && response.result.data[targetName]) {
      result = response.result.data[targetName];
    }
  }
  return {
    response: result,
  };
};
export default remoteBbModelGetOne;
