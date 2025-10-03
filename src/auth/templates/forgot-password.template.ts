export const getForgotPasswordEmailTemplate = (
  verificationUrl: string,
): string => {
  return `<!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <style>
          body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
          }
          .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
          }
          .email-body {
            font-size: 16px;
            color: #333333;
            line-height: 1.6;
          }
          .email-body h1 {
            color: #007bff;
          }
          .button {
            display: inline-block;
            font-size: small;
            background-color: #007bff;
            color: #ffffff;
            padding: 10px 10px;
            border-radius: 4px;
            text-decoration: none;
            margin-top: 20px;
          }
          .button:hover {
            background-color: #0056b3;
          }
        </style>
      </head>
      <body>
        <div class="email-container">
          <div class="email-body">
            <h1>Welcome to Projas-ConvBI</h1>
            <p>Hi there,</p>
            <p>Please click the following link to change your password:</p>
            <a href="${verificationUrl}" target="_blank" class="button">Change Password</a>
          </div>
        </div>
      </body>
    </html>`;
};
