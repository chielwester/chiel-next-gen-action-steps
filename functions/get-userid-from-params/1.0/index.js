const getUseridFromParams = async ({ params }) => {
  return { result: params.auth_info.user_id };
};

export default getUseridFromParams;
