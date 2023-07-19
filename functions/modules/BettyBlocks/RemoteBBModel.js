var _a;
import { RemoteModel } from './RemoteModel';
class RemoteBBModel extends RemoteModel {
    set fieldMap(fieldMap) {
        this._fieldMap = fieldMap;
    }
    constructor(name, params, appUuid, appIdentifier, debug = false, token = '') {
        super(name, params, debug);
        this._fieldMap = [];
        this._queryFilter = '';
        this._url = '';
        this._token = '';
        this._modelName = 'RemoteBBModel';
        this._url = `https://${appIdentifier}/api/runtime/${appUuid}`;
        this._token = token;
    }
    static createRemoteResultsFromPaths(paths = []) {
        const result = {};
        paths.forEach((item) => {
            const parts = item.value.split('.');
            parts.reduce((obj, key) => {
                if (!obj[key]) {
                    // eslint-disable-next-line no-param-reassign
                    obj[key] = {};
                }
                return obj[key];
            }, result);
        });
        return this.remoteResultsToString(result);
    }
    createNestedFilterWithPaths(conditions, paths = []) {
        for (const condition of conditions) {
            if (condition.filters) {
                this._queryFilter = `{_${condition.operator}: [${this.createNestedFilterWithPaths(condition.filters, paths)}]}`;
            }
            else {
                const value = typeof condition.value === 'string'
                    ? `"${condition.value}"`
                    : condition.value;
                const fieldParameters = paths.find((path) => path.key === condition.field);
                if (fieldParameters) {
                    const statement = fieldParameters.value
                        .split('.')
                        .reverse()
                        .reduce((acc, key) => `{${key}: ${acc || `{eq: ${value} }`} }`, '');
                    this._queryFilter += `${statement},`;
                }
                else {
                    this._queryFilter += `{${condition.field}: {${condition.operator}: ${value}}},`;
                }
            }
        }
        return this._queryFilter;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    createNestedFilter(filters) {
        for (const item of filters) {
            if (item.filters) {
                this._queryFilter = `{_${item.operator}: [${this.createNestedFilter(item.filters)}]},`;
            }
            else {
                const value = typeof item.value === 'object' ? item.value : `"${item.value}"`;
                const remoteField = this.remoteFields[item.field] || null;
                if (remoteField) {
                    this._queryFilter += `{${remoteField.model.toLowerCase()}:{${remoteField.property}: {${item.operator}: ${value}}}},`;
                }
                else {
                    this._queryFilter += `{${item.field}: {${item.operator}: ${value}}},`;
                }
            }
        }
        return this._queryFilter;
    }
    static createOptions(query, token) {
        return {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json;charset=utf-8',
                accept: 'application/json',
                Authorization: token ? `Bearer ${token}` : '',
            },
            body: JSON.stringify(query),
        };
    }
    async login(authProfileUuid, username, password) {
        const loginQuery = {
            query: `mutation login {
        login(
          authProfileUuid: "${authProfileUuid}",
          username: "${username}",
          password: "${password}"
        )
        {
          jwtToken
          refreshToken
        }
      }`,
        };
        const options = RemoteBBModel.createOptions(loginQuery);
        const response = await this.call(this._url, options);
        if (response instanceof Response && response.status === 200) {
            const result = await response.json();
            return { result };
        }
        const result = await response.text();
        return {
            result: {
                errors: [
                    {
                        extensions: {
                            statusCode: 401,
                        },
                        message: result,
                    },
                ],
            },
        };
    }
    getResultFields() {
        const remoteResultFields = {};
        Object.keys(this.remoteFields).forEach((key) => {
            const remoteResultField = remoteResultFields[this.remoteFields[key].model] || undefined;
            if (remoteResultField) {
                remoteResultField.push(this.remoteFields[key].property);
            }
            else {
                remoteResultFields[this.remoteFields[key].model] = [
                    this.remoteFields[key].property,
                ];
            }
        });
        const fields = Object.keys(remoteResultFields).map((key) => `${key} { ${remoteResultFields[key].join(' ')} }`);
        return [...this.localFields, ...fields];
    }
    // eslint-disable-next-line class-methods-use-this
    remapPathEntry(item, fieldMap) {
        const result = {};
        this.params.select.forEach((field) => {
            this.debug(`remapPathEntry - [${field}] processing`);
            const fieldMapEntry = fieldMap.find((entry) => entry.key === field);
            if (fieldMapEntry) {
                const keys = fieldMapEntry.value.split('.');
                let value = item;
                for (const key of keys) {
                    if (value === undefined)
                        break;
                    if (value === null)
                        break;
                    if (typeof value !== 'object')
                        break;
                    if (Object.prototype.hasOwnProperty.call(value, key)) {
                        value = value[key];
                    }
                    else {
                        break;
                    }
                }
                result[fieldMapEntry.key] = value || null;
            }
            else {
                result[field] = item[field] || null;
            }
        });
        this.debug('WAT IS DIT?', result);
        return result;
    }
    remapPathEntries(items, fieldMap) {
        const result = [];
        items.forEach((item) => {
            result.push(this.remapPathEntry(item, fieldMap));
        });
        return result;
    }
    remapEntry(item) {
        const mappedItem = {};
        const properties = Object.keys(item);
        properties.forEach((key) => {
            if (typeof item[key] !== 'object') {
                mappedItem[key] = item[key];
            }
            else {
                let isMapped = false;
                for (const remoteKey of Object.keys(this.remoteFields)) {
                    const remoteField = this.remoteFields[remoteKey];
                    if (remoteField.model === key &&
                        Object.prototype.hasOwnProperty.call(item[key], remoteField.property)) {
                        mappedItem[remoteKey] = item[key][remoteField.property];
                        isMapped = true;
                    }
                }
                if (!isMapped) {
                    this.debug(`remapEntry - [${key} | ${item[key]}] - MAPPING FAILED`);
                }
            }
        });
        return mappedItem;
    }
    remapAllResponse(result) {
        this.debug('remapAllResponse - START');
        const mappedData = [];
        if (result.data &&
            result.data[this.name] &&
            result.data[this.name].results) {
            result.data[this.name].results.forEach((item) => {
                this.debug(`remapAllResponse - Remapping [${item}]`);
                const mappedItem = this.remapEntry(item);
                mappedData.push(mappedItem);
            });
            // eslint-disable-next-line no-param-reassign
            result.data[this.name].results = mappedData;
        }
        this.debug('remapAllResponse - END');
    }
    remapOneResponse(result) {
        this.debug('remapOneResponse - START');
        const mappedData = [];
        if (result.data && result.data[this.name]) {
            const item = result.data[this.name];
            this.debug(`remapOneResponse - Remapping [${item}]`);
            const mappedItem = this.remapEntry(item);
            mappedData.push(mappedItem);
            // eslint-disable-next-line no-param-reassign
            result.data[this.name] = mappedItem;
        }
        this.debug('remapOneResponse - END');
    }
    async getAllWithPath(fieldMap) {
        this.debug(`getAllWithPaths - START`);
        const filter = this.params.conditions && this.params.conditions.length > 0
            ? `(where:${this.createNestedFilterWithPaths(this.params.conditions, fieldMap)})`
            : '';
        const resultFields = `${this.params.select
            .map((field) => fieldMap.find((item) => item.key === field) === undefined ? field : '')
            .join(' ')} ${RemoteBBModel.createRemoteResultsFromPaths(fieldMap)}`.trim();
        const query = {
            query: `{${this.name}${filter}{results {${resultFields}}}}`,
        };
        const options = RemoteBBModel.createOptions(query, this._token);
        const response = await this.call(this._url, options);
        if (response.ok && response.status === 200) {
            const result = await response.json();
            this.debug(`getAllWithPaths - FOUND - RESULT`, JSON.stringify(result));
            if (result.data &&
                result.data[this.name] &&
                result.data[this.name].results &&
                result.data[this.name].results.length > 0) {
                this.debug(`RESULTS - [${result.data[this.name].results}]`);
                if (fieldMap.length > 0) {
                    result.data[this.name].results = this.remapPathEntries(result.data[this.name].results, fieldMap);
                }
            }
            this.debug(`getAllWithPaths - END - RESULT`, JSON.stringify(result));
            return { result };
        }
        const result = await response.text();
        this.debug(`getAllWithPaths - END - ERROR`, result);
        return { result };
    }
    async getAll() {
        this.debug(`getAll - START`);
        const filter = this.params.conditions && this.params.conditions.length > 0
            ? `where:${this.createNestedFilter(this.params.conditions)}`
            : '';
        this.debug(`getAll - FILTER - [${filter}]`);
        const skip = this.params.skip || 0;
        const take = this.params.take || 20;
        const query = {
            query: `{${this.name}(${filter.length ? `${filter},` : ''} skip: ${skip}, take: ${take}){results {${this.getResultFields().join(' ')}} totalCount }}`,
        };
        this.debug(`getAll - QUERY - [${JSON.stringify(query)}]`);
        const options = RemoteBBModel.createOptions(query, this._token);
        const response = await this.call(this._url, options);
        if (response.ok && response.status === 200) {
            const result = await response.json();
            if (Object.keys(this.remoteFields).length > 0) {
                this.remapAllResponse(result);
            }
            this.debug(`getAll - END - RESULT`, JSON.stringify(result));
            return { result };
        }
        const result = await response.text();
        this.debug(`getAll - END - ERROR`, result);
        return { result };
    }
    async getOne() {
        this.debug(`getOne - START`);
        const filter = this.params.conditions && this.params.conditions.length > 0
            ? `(where:${this.createNestedFilter(this.params.conditions)})`
            : '';
        this.debug(`getOne - FILTER - [${filter}]`);
        const query = {
            query: `{${this.name}${filter}{${this.getResultFields().join(' ')}}}`,
        };
        this.debug(`getOne - QUERY - [${JSON.stringify(query)}]`);
        const options = RemoteBBModel.createOptions(query, this._token);
        const response = await this.call(this._url, options);
        if (response.ok && response.status === 200) {
            const result = await response.json();
            if (Object.keys(this.remoteFields).length > 0) {
                this.remapOneResponse(result);
            }
            this.debug(`getOne - END - RESULT`, JSON.stringify(result));
            return { result };
        }
        const result = await response.text();
        this.debug(`getOne - END - ERROR`, result);
        return { result };
    }
}
_a = RemoteBBModel;
RemoteBBModel.remoteResultsToString = (obj) => Object.entries(obj)
    .map(([key, value]) => {
    if (Object.keys(value).length > 0) {
        return `${key} { ${_a.remoteResultsToString(value)} }`;
    }
    return key;
})
    .join(' ');
export default RemoteBBModel;
