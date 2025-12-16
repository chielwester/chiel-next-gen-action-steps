const sendSms = async ({
  accessKey,
  workspaceId,
  channelId,
  message,
  phoneNumber,
}) => {
  const url = `https://nest.messagebird.com/workspaces/dc3e60d8-8c2f-49d5-b6e1-eb5579baf237/channels/6b4e829e-03b3-4c21-acca-5367bb217095/messages`;
};

export default sendSms;
