export interface IAuthInfo {
  auth_profile: string;
  raw_jwt: string;
  user_id: number;
}

export interface IEquation {
  field: string;
  operator: string;
  value: any;
}
export interface ICondition {
  filters: ICondition | Array<IEquation>;
  operator: string;
}

export interface IMethod {
  endpoint: string;
  many: boolean;
  method: string;
}
export interface IMetaInfo {
  methods: Array<IMethod>;
  schema_type: string;
}
export interface IModel {
  meta_info: IMetaInfo;
}

export interface ISource {
  api_key: string;
  host: string;
}

export interface IDataSourceInfo {
  kind: string;
  model: IModel;
  source: ISource;
}
export interface IParams {
  auth_info?: IAuthInfo;
  conditions?: Array<ICondition>;
  data_source_info: IDataSourceInfo;
  input: object | null;
  select: Array<string>;
  skip: number;
  sort: object | null;
  take: number;
  total_count: boolean;
  variables: Array<any>;
}
