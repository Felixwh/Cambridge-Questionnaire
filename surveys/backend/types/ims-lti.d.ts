declare module 'ims-lti' {
  export class Provider {
    constructor(consumerKey: string, consumerSecret: string, params: any);
    valid_request(req: any, callback: (err: Error | null, isValid: boolean) => void): void;
    generate_request_params(): any;
    to_request_params(): any;
    sign_request(url: string, method: string, params: any): any;
    valid_signature(req: any, secret: string): boolean;
    valid_timestamp_and_nonce(req: any, timestamp: number, nonce: string): boolean;
    valid_oauth_timestamp(timestamp: number): boolean;
    valid_oauth_nonce(nonce: string): boolean;
  }

  export interface LtiParams {
    lti_message_type: string;
    lti_version: string;
    resource_link_id: string;
    user_id: string;
    roles: string;
    context_id: string;
    context_title: string;
    tool_consumer_instance_guid: string;
    [key: string]: any;
  }
} 