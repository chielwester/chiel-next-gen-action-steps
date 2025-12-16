import groupBy from 'lodash';
import Liquid from '../../utils/liquid.min';

const renderJsonResponse = async ({ json, variables }) => {
  const engine = new Liquid();
  engine.registerFilter('group', (collection, key) => groupBy(collection, key));

  const renderedJson = engine.parseAndRenderSync(
    json,
    variables.reduce((ctx, { key, value }) => {
      ctx[key] = value;
      return ctx;
    }, {}),
  );

  return {
    response: {
      body: JSON.stringify(JSON.parse(renderedJson)),
      statusCode: 200,
      headers: [['Content-Type', 'application/json']],
    },
  };
};

export default renderJsonResponse;
