const createImanageFolder = async ({
  customerId,
  libraryId,
  workspaceId,
  parentId,
  foldername,
  authToken,
}) => {
  const requestOptions = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Auth-Token': authToken,
    },
    body: JSON.stringify({ name: foldername }),
  };

  const requestUrl = `https://cloudimanage.com/api/v2/customers/${customerId}/libraries/${libraryId}/${
    parentId
      ? `folders/${parentId}/subfolders`
      : `workspaces/${workspaceId}/folders`
  }`;

  const response = await fetch(requestUrl, requestOptions);

  const responseJson = await response.json();

  return {
    result: responseJson.data.id,
  };
};

export default createImanageFolder;
