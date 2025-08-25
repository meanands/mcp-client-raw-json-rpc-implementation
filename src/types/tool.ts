export interface Tool {
    name:        string;
    title:       string;
    description: string;
    inputSchema: InputSchema;
}

export interface InputSchema {
    type:                 string;
    properties:           Properties;
    required:             string[];
    additionalProperties: boolean;
    $schema:              string;
}

export interface Properties {
    packageName: PackageName;
}

export interface PackageName {
    type:        string;
    description: string;
}
