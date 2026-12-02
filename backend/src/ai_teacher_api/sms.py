"""Send the parent OTP by SMS.

The SMS gateway is not chosen yet (SRS Appendix F: Hutch is proposed). Until
then SMS_PROVIDER=console writes the OTP to the API log, which is fine for a
test server only. Add the real gateway as another provider here.
"""

import logging

from . import config

logger = logging.getLogger("ai_teacher_api")


def send_otp(phone: str, code: str) -> None:
    if config.SMS_PROVIDER == "console":
        logger.warning("OTP for %s is %s (SMS_PROVIDER=console, test servers only)", phone, code)
        return
    raise RuntimeError(f"Unknown SMS_PROVIDER: {config.SMS_PROVIDER}")
