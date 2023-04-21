declare function smtp<T = object>(
  smtpConfig: object,
  emailDetails: object,
): Promise<T>;
type Variable = string | number | Record<string, any>;

declare function gql<T>(
  query: string,
  variables?: Record<string, Variable>,
): Promise<T>;

// declare function context<T = string>(variable: string): Promise<T>;

declare function fetch<T = any>(url: string, options?: any): Promise<T>;

declare function storeFile(
  modelName: string,
  propertyName: string,
  file:
    | string
    | {
        contentType: string;
        extension: string;
        fileBuffer: any;
        fileName: string;
      },
  options?: { headers: { [key: string]: string } },
): Promise<string>;

declare function setImmediate(callback: any): number;
