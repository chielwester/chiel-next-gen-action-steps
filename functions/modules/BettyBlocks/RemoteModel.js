/* eslint-disable no-underscore-dangle */
/* eslint-disable class-methods-use-this */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-console */
class RemoteModel {
    constructor(name, params, debugMode = false) {
        this._debugMode = false;
        this._modelName = "RemoteModel";
        this.localFields = [];
        this.remoteFields = {};
        this.debugMode = debugMode;
        this.debug(`INITIALIZING`);
        this.name = name;
        this.params = params;
        this.initFields(params.select);
        this.debug(`INITIALIZED`);
    }
    initFields(select) {
        select.forEach((item) => {
            if (item.startsWith(RemoteModel.REMOTE_LINK_PREFIX) &&
                item.includes(RemoteModel.REMOTE_PROPERTY_PREFIX)) {
                const processingName = item.substring(RemoteModel.REMOTE_LINK_PREFIX.length);
                let type = "";
                if (processingName.startsWith(RemoteModel.REMOTE_LINK_TYPE_ONE)) {
                    type = processingName.substring(0, RemoteModel.REMOTE_LINK_TYPE_ONE.length);
                }
                else if (processingName.startsWith(RemoteModel.REMOTE_LINK_TYPE_MANY)) {
                    type = processingName.substring(0, RemoteModel.REMOTE_LINK_TYPE_MANY.length);
                }
                this.debug(`initFields - TYPE - [${type}]`);
                const [model, property] = item
                    .substring(RemoteModel.REMOTE_LINK_PREFIX.length + type.length)
                    .split(RemoteModel.REMOTE_PROPERTY_PREFIX);
                this.debug(`initFields - MODEL - [${type}]`);
                this.debug(`initFields - PROPERTY - [${type}]`);
                this.remoteFields[item] = {
                    type,
                    model: [model[0].toLowerCase(), ...model.slice(1)].join(""),
                    property: [property[0].toLowerCase(), ...property.slice(1)].join(""),
                };
            }
            else {
                this.localFields.push(item);
            }
        });
    }
    set debugMode(value) {
        this._debugMode = value;
    }
    debug(...args) {
        if (this._debugMode) {
            if (args && args[0] && typeof args[0] === "string")
                // eslint-disable-next-line no-param-reassign
                args[0] = `${this._modelName} - ${args[0]}`;
            console.debug(...args);
        }
    }
    createFetchErrorResponse(status = 500, statusText = "Unknown error occurred", ok = false) {
        const text = async () => statusText;
        const json = async () => ({ statusText });
        return {
            status,
            statusText,
            ok,
            text,
            json,
        };
    }
    async call(url, options = {}) {
        this.debug(`call - START`, url, options);
        try {
            this.debug("TRY THE FETCH");
            const response = await fetch(url, options);
            this.debug("DONE THE FETCH");
            if (!response.ok)
                this.debug("FETCH ERROR");
            this.debug(`call - END`, url, options, JSON.stringify(response));
            return response;
        }
        catch (fetchError) {
            this.debug("ERROR");
            this.debug(`Fetch error - [${fetchError.message}]`);
            switch (true) {
                case fetchError instanceof TypeError:
                    console.error("TypeError:", fetchError.message);
                    return this.createFetchErrorResponse(500, fetchError.message);
                default:
                    console.error("Unknown Exception:", fetchError);
                    return this.createFetchErrorResponse(500, fetchError);
            }
        }
    }
}
RemoteModel.REMOTE_LINK_PREFIX = "rmtLink";
RemoteModel.REMOTE_LINK_TYPE_ONE = "One";
RemoteModel.REMOTE_LINK_TYPE_MANY = "Many";
RemoteModel.REMOTE_PROPERTY_PREFIX = "RmtProp";
export { RemoteModel };
