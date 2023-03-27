import xml2json from 'simple-xml2json';

const parseXml = async ({ request }) => {
  const requestBody = request.body;
  // console.log('BODUY', requestBody);
  const xml = xml2json.parser(requestBody);
  // console.log('XML: ', xml);
  console.log('XML IS PARSED');
  return {
    result: {
      statusCode: 200,
      body: JSON.stringify(xml),
      headers: [['Content-Type', 'application/json']],
    },
  };
};

export default parseXml;
