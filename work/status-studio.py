import os
from pip._vendor import truststore
truststore.inject_into_ssl()
from huggingface_hub import HfApi
api = HfApi()
for repo in [os.environ["HF_OWNER"].strip() + "/Orfeu-Engine", os.environ["HF_OWNER"].strip() + "/Orfeu-ACE-Step-15", os.environ["HF_OWNER"].strip() + "/Orfeu"]:
    info = api.space_info(repo)
    print(repo, info.runtime.stage if info.runtime else "unknown", info.sha, flush=True)
