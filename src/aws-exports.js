const awsmobile = {
    "aws_project_region": "us-east-1",
    "aws_cognito_region": "us-east-1",
    "aws_user_pools_id": "eu-north-1_NB4Xk4mVn", 
    "aws_user_pools_web_client_id": "v08pqj8b3dug0svh8ne2p096p",
    // ADD THESE TWO LINES BELOW:
    "aws_appsync_graphqlEndpoint": "https://3x6abciyrvcxhdhzjvu6qoulna.appsync-api.eu-north-1.amazonaws.com/graphql",
    "aws_appsync_region": "us-east-1",
    "oauth": {},
    "aws_cognito_username_attributes": ["EMAIL"],
    "aws_cognito_social_providers": [],
    "aws_cognito_signup_attributes": ["EMAIL"],
    "aws_cognito_mfa_configuration": "OFF",
    "aws_cognito_mfa_types": [],
    "aws_cognito_password_protection_settings": {
        "passwordPolicyMinLength": 8,
        "passwordPolicyCharacters": []
    },
    "aws_cognito_verification_mechanisms": ["EMAIL"]
};

export default awsmobile;