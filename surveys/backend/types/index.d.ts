declare module 'ims-lti' {
  export class Provider {
    constructor(consumerKey: string, consumerSecret: string, params: any);
    valid_request(req: any, callback: (err: Error | null, isValid: boolean) => void): void;
  }
} 