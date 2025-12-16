const renderJsonResponse = async ({ json }) => ({
  response: {
    body: JSON.stringify(JSON.parse(json)),
    statusCode: 200,
    headers: [['Content-Type', 'application/json']],
  },
});

export default renderJsonResponse;
