export interface IResource {
    dispose(): Promise<void>;
}
export interface IObjectHandle<TObject> extends IResource {
    readonly instance: TObject;
}
