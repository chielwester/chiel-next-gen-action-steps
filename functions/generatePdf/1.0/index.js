const generatePdf = async ({
  template,
  model,
  property: [{ name: propertyName }],
  fileName,
  apiKey,
  variables,
}) => {
  const requestOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
    method: 'POST',
    body: JSON.stringify({
      user_credentials: apiKey,
      doc: {
        document_content: template,
        type: 'pdf',

        // prince_options: {
        //   media:   "screen",          // use screen styles instead of print styles
        //   baseurl: "http://hello.com" // URL to use for generating absolute URLs for assets from relative URLs
        // }
      },
    }),
  };

  const response = await fetch(
    'https://api.docraptor.com/docs',
    requestOptions,
  );

  const fileBuffer = await response.blob().buffer;

  const reference = await storeFile(model.name, propertyName, {
    contentType: 'application/pdf',
    extension: 'pdf',
    fileName,
    fileBuffer: fileBuffer,
  });

  return {
    result: reference,
  };
};

export default generatePdf;
