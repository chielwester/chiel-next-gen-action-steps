const createHighqFolder = async ({ parentFolderId, foldername, authToken }) => {
  const requestOptions = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
      Accept: 'application/json',
    },
    body: JSON.stringify({ name: foldername }),
  };

  const requestUrl = `https://integrationbeta.highq.com/integrationbeta/api/1/folders?parentfolderid=${parentFolderId}&allowduplicatefolder=true`;

  const response = await fetch(requestUrl, requestOptions);

  const responseJson = await response.json();

  return {
    result: responseJson.id,
  };
};

export default createHighqFolder;
