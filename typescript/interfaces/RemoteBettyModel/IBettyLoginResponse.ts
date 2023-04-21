export interface IBettyLoginResponse {
  result: IBettyLoginData | string;
}

export interface IBettyLoginData {
  data?: {
    login: {
      jwtToken: string;
      refreshToken: string;
    };
  };
  errors?: [
    {
      extensions: {
        statusCode: number;
      };
      message: string;
    }
  ];
}
