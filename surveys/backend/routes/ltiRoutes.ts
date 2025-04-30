import express, { Request, Response, Router, RequestHandler } from 'express';
import { createLtiProvider, REQUIRED_LTI_PARAMS } from '../config/lti';
import { Survey } from '../models/Survey';
import { Survey_Response } from '../models/Survey_Response';

const router: Router = express.Router();

// LTI Launch endpoint
const launchHandler: RequestHandler = async (req, res, next) => {
  try {
    // Validate required LTI parameters
    const missingParams = REQUIRED_LTI_PARAMS.filter(param => !req.body[param]);
    if (missingParams.length > 0) {
      res.status(400).json({
        error: 'Missing required LTI parameters',
        missing: missingParams
      });
      return;
    }

    // Create and validate LTI provider
    const provider = createLtiProvider(req);
    const isValid = await new Promise((resolve) => {
      provider.valid_request(req, (err: Error | null, isValid: boolean) => {
        resolve(!err && isValid);
      });
    });

    if (!isValid) {
      res.status(401).json({ error: 'Invalid LTI request' });
      return;
    }

    // Get user information from LTI launch
    const userId = req.body.user_id;
    const roles = req.body.roles.split(',');
    const contextId = req.body.context_id;
    const resourceLinkId = req.body.resource_link_id;

    // Find or create a survey for this LTI context
    let survey = await Survey.findOne({ ltiContextId: contextId });
    if (!survey) {
      survey = await Survey.create({
        name: `Survey for ${req.body.context_title}`,
        description: 'Survey created via LTI integration',
        instructions: 'Please complete this survey',
        ltiContextId: contextId,
        ltiResourceLinkId: resourceLinkId
      });
    }

    // Redirect to the survey with user context
    res.redirect(`/surveys/${survey._id}?lti_user_id=${userId}&lti_roles=${roles.join(',')}`);
  } catch (error) {
    console.error('LTI Launch Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Submit survey response
const submitResponseHandler: RequestHandler = async (req, res, next) => {
  try {
    const { surveyId, surveyName, questionId, answer } = req.body;
    const ltiUserId = req.query.lti_user_id as string;
    const ltiContextId = req.query.lti_context_id as string;
    const ltiRoles = (req.query.lti_roles as string)?.split(',');

    if (!ltiUserId || !ltiContextId) {
      res.status(400).json({ error: 'Missing LTI user information' });
      return;
    }

    const response = await Survey_Response.create({
      surveyId,
      surveyName,
      questionId,
      answer,
      ltiUserId,
      ltiContextId,
      ltiRoles
    });

    res.status(201).json(response);
  } catch (error) {
    console.error('Error submitting response:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

router.post('/launch', launchHandler);
router.post('/submit-response', submitResponseHandler);

// LTI XML Configuration endpoint (for edX tool configuration)
router.get('/config.xml', (req: Request, res: Response) => {
  const config = `<?xml version="1.0" encoding="UTF-8"?>
<cartridge_basiclti_link xmlns="http://www.imsglobal.org/xsd/imslticc_v1p0"
    xmlns:blti = "http://www.imsglobal.org/xsd/imsbasiclti_v1p0"
    xmlns:lticm ="http://www.imsglobal.org/xsd/imslticm_v1p0"
    xmlns:lticp ="http://www.imsglobal.org/xsd/imslticp_v1p0"
    xmlns:xsi = "http://www.w3.org/2001/XMLSchema-instance"
    xsi:schemaLocation = "http://www.imsglobal.org/xsd/imslticc_v1p0 http://www.imsglobal.org/xsd/lti/ltiv1p0/imslticc_v1p0.xsd
    http://www.imsglobal.org/xsd/imsbasiclti_v1p0 http://www.imsglobal.org/xsd/lti/ltiv1p0/imsbasiclti_v1p0.xsd
    http://www.imsglobal.org/xsd/imslticm_v1p0 http://www.imsglobal.org/xsd/lti/ltiv1p0/imslticm_v1p0.xsd
    http://www.imsglobal.org/xsd/imslticp_v1p0 http://www.imsglobal.org/xsd/lti/ltiv1p0/imslticp_v1p0.xsd">
    <blti:title>Survey Tool</blti:title>
    <blti:description>Interactive survey tool for edX courses</blti:description>
    <blti:launch_url>${process.env.APP_URL}/lti/launch</blti:launch_url>
    <blti:extensions platform="canvas.instructure.com">
        <lticm:property name="tool_id">survey_tool</lticm:property>
        <lticm:property name="privacy_level">public</lticm:property>
    </blti:extensions>
    <cartridge_bundle identifierref="BLTI001_Bundle"/>
    <cartridge_icon identifierref="BLTI001_Icon"/>
</cartridge_basiclti_link>`;

  res.set('Content-Type', 'application/xml');
  res.send(config);
});

export default router; 