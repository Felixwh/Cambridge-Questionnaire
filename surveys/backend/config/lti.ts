import { Provider } from 'ims-lti';

// LTI Consumer key and secret (these should be moved to environment variables)
export const LTI_CONFIG = {
  consumerKey: process.env.LTI_CONSUMER_KEY || 'your_consumer_key',
  consumerSecret: process.env.LTI_CONSUMER_SECRET || 'your_consumer_secret',
};

// Create LTI provider instance
export const createLtiProvider = (req: any) => {
  return new Provider(
    LTI_CONFIG.consumerKey,
    LTI_CONFIG.consumerSecret,
    req.body
  );
};

// LTI launch URL (this should match the URL configured in edX)
export const LTI_LAUNCH_URL = '/lti/launch';

// Required LTI parameters
export const REQUIRED_LTI_PARAMS = [
  'lti_message_type',
  'lti_version',
  'resource_link_id',
  'user_id',
  'roles',
  'context_id',
  'context_title',
  'tool_consumer_instance_guid'
] as const; 