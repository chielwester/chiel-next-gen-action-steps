const uploadToImanage = async ({
  customerId,
  libraryId,
  folderId,
  filename,
  authToken,
  fileURL: { name: originalFilename, url: fileurl },
}) => {
  const resourceURL = `https://cloudimanage.com/work/api/v2/customers/${customerId}/libraries/${libraryId}/folders/${folderId}/documents`;

  const extension = originalFilename.split('.').pop();

  const response = await fetch(fileurl);

  const blob = await response.blob();

  const { buffer } = blob;

  const json = JSON.stringify({
    warnings_for_required_and_disabled_fields: true,
    doc_profile: {
      name: filename || originalFilename,
      extension,
    },
    user_trustees: [],
    group_trustees: [],
  });

  const request = {
    method: 'POST',
    headers: { 'X-Auth-Token': authToken },
    formData: [
      { key: 'profile', type: 'buffer', value: json },
      { key: 'file', type: 'buffer', value: buffer },
    ],
  };

  const imanageResponse = await fetch(resourceURL, request);
  const responseJSON = await imanageResponse.json();

  return { result: responseJSON.data.id };
};

export default uploadToImanage;
