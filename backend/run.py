from app import create_app, db
from app.models.user import User
from app.models.scholar import Scholar
from app.models.guide import Guide
from app.models.committee import Committee
from app.models.meeting import Meeting
from app.models.progress_report import ProgressReport
from app.models.exam import Exam
from app.models.travel_grant import TravelGrant
from app.models.thesis import ThesisSubmission
from app.models.leave import LeaveApplication
from app.models.document import StudentDocument

app = create_app()

@app.shell_context_processor
def make_shell_context():
    return {
        'db': db,
        'User': User,
        'Scholar': Scholar,
        'Guide': Guide,
        'Committee': Committee,
        'Meeting': Meeting,
        'ProgressReport': ProgressReport,
        'Exam': Exam,
        'TravelGrant': TravelGrant,
        'ThesisSubmission': ThesisSubmission,
        'LeaveApplication': LeaveApplication,
        'StudentDocument': StudentDocument
    }

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)