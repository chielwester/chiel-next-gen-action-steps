import FlatMapper from './FlatMapper';
class RemoteBettyModel {
    static async login(url, authProfileUuid, username, password) {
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
        const options = this.createOptions(loginQuery);
        const response = await this.call(url, options);
        if (response.status === 200) {
            const result = await response.json();
            return { result };
        }
        const result = await response.text();
        return { result };
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    static createNestedFilter(filters) {
        for (const item of filters) {
            if (item.filters) {
                this._queryFilter = `{_${item.operator}: [${this.createNestedFilter(item.filters)}]},`;
            }
            else {
                const value = typeof item.value === 'object' ? item.value : `"${item.value}"`;
                this._queryFilter += `{${item.field}: {${item.operator}: ${value}}},`;
            }
        }
        return this._queryFilter;
    }
    static createNestedFilterWithParentIds(filters, parentFields) {
        // eslint-disable-next-line no-restricted-syntax
        for (const item of filters) {
            if (item.filters) {
                this._queryFilter = `{_${item.operator}: [${this.createNestedFilterWithParentIds(item.filters, parentFields)}]},`;
            }
            else {
                const value = typeof item.value === 'object' ? item.value : `"${item.value}"`;
                const parentField = parentFields.find((field) => field.key === item.field);
                if (parentField) {
                    this._queryFilter += `{${parentField.value.toLowerCase()}:{id: {${item.operator}: ${value}}}},`;
                }
                else {
                    this._queryFilter += `{${item.field}: {${item.operator}: ${value}}},`;
                }
            }
        }
        return this._queryFilter;
    }
    static checkFlattenedParameters(properties, fieldMapping) {
        properties.forEach((property) => {
            if (fieldMapping.filter((fieldMap) => fieldMap.key === property).length ===
                0)
                throw new Error(`Property ${property} has no field map`);
        });
    }
    static fieldMappingToArray(fieldMapping) {
        const result = [];
        fieldMapping.forEach((fieldMap) => {
            if (result.includes(fieldMap.value))
                result.push(fieldMap.value);
        });
        return result;
    }
    static getFlattenedFieldMapLine(line, indentation = '') {
        const parts = line.split('.');
        const key = parts.shift();
        if (parts.length === 0)
            return `${indentation}${key}\n`;
        let result = `${indentation}${key} {\n`;
        result += this.getFlattenedFieldMapLine(parts.join('.'), `${indentation}  `);
        result += `${indentation}}\n`;
        return result;
    }
    static getFlattenedFieldMapping(fieldMap) {
        return fieldMap.map((line) => this.getFlattenedFieldMapLine(line)).join('');
    }
    static async getAllFlattened(url, model, token, properties, conditions, fieldMapping) {
        this.checkFlattenedParameters(properties, fieldMapping);
        const flatProperties = this.getFlattenedFieldMapping(this.fieldMappingToArray(fieldMapping));
        const flatFilter = FlatMapper.flattenConditions(conditions, fieldMapping);
    }
    static async getAllWithParentIds(url, model, token, properties, conditions, parentFields) {
        const filteredProperties = properties.filter((value) => parentFields.filter((parentField) => parentField.key === value)
            .length === 0);
        parentFields.forEach((parentField) => filteredProperties.push(`${parentField.value.toLowerCase()} { id }`));
        const filter = conditions.length > 0
            ? `(where:${this.createNestedFilterWithParentIds(conditions, parentFields)})`
            : '';
        const getAllQuery = {
            query: `{${model}${filter}{results {${filteredProperties.join(' ')}}}}`,
        };
        const options = this.createOptions(getAllQuery, token);
        const response = await this.call(url, options);
        if (response.status === 200) {
            const result = await response.json();
            return { result };
        }
        const result = await response.text();
        return { result };
    }
    static async getAll(url, model, token, properties, conditions) {
        const filter = conditions.length > 0
            ? `(where:${this.createNestedFilter(conditions)})`
            : '';
        console.log('filter', filter);
        const getAllQuery = {
            query: `{${model}${filter}{results {${properties.join(' ')}}}}`,
        };
        console.log('getAllQuery', getAllQuery);
        const options = this.createOptions(getAllQuery, token);
        const response = await this.call(url, options);
        if (response.status === 200) {
            const result = await response.json();
            return { result };
        }
        const result = await response.text();
        return { result };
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
    static async call(url, options = {}) {
        const response = await fetch(url, options);
        return response;
    }
}
RemoteBettyModel._queryFilter = '';
export default RemoteBettyModel;
