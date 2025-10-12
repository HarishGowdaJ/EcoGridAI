# EcoGridAI - Real-Time Carbon & Emission Monitoring

## DevOps Automation Flow

The EcoGridAI project includes a complete DevOps automation pipeline that ensures continuous integration and deployment of the ML model and Streamlit dashboard.

### Automation Workflow

1. **Developer pushes code** → GitHub Actions triggers the CI/CD pipeline on every push or pull request to the main branch.
2. **Model retrains automatically** → The pipeline runs `python scripts/train_model.py` to retrain the ML model with the latest data.
3. **Updated model saved** → The trained model is saved to `DevOps/models/model.pkl` and committed back to the repository.
4. **Dashboard rebuilds and deploys** → The Streamlit dashboard container is rebuilt using Docker and can be deployed automatically to Streamlit Cloud or Render.

### Key Components

- **GitHub Actions Workflow** (`DevOps/.github/workflows/train.yml`): Handles CI/CD automation
- **Docker Container** (`DevOps/Dockerfile`): Provides consistent environment for the Streamlit app
- **Local Testing** (`DevOps/ci/train.yml`): Allows testing the pipeline locally
- **Deployment Guides**: Documentation for deploying to various cloud platforms

### Environment Variables and Secrets

For production deployments, configure the following:

- `STREAMLIT_API_KEY`: API key for Streamlit Cloud deployments
- `GH_TOKEN`: GitHub token with repository access for automated commits (stored as GitHub Actions secret)

### Getting Started

1. Clone the repository
2. Navigate to the DevOps directory: `cd DevOps`
3. Follow the setup guides in `ci/docker-setup.md` and `ci/deployment-guide.md`

For more details on the DevOps setup, refer to the documentation in the `DevOps/` directory.