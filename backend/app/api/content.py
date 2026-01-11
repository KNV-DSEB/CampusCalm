from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.content import Content
from app.schemas.content import ContentResponse, ContentListResponse

router = APIRouter(prefix="/content", tags=["Content Library"])

# Enhanced content library with detailed descriptions and instructions
SAMPLE_CONTENT = [
    {
        "id": 1,
        "title": "Hít thở 4-7-8",
        "description": "Kỹ thuật thở được bác sĩ Andrew Weil phát triển, giúp bạn thư giãn sâu và giảm căng thẳng chỉ trong vài phút",
        "category": "breathing",
        "content_type": "interactive",
        "duration_minutes": 5,
        "content_data": {
            "steps": [
                {"phase": "inhale", "duration": 4, "text": "Hít vào qua mũi"},
                {"phase": "hold", "duration": 7, "text": "Giữ hơi nhẹ nhàng"},
                {"phase": "exhale", "duration": 8, "text": "Thở ra qua miệng"}
            ],
            "cycles": 4
        },
        "is_premium": False
    },
    {
        "id": 2,
        "title": "Thiền chánh niệm buổi sáng",
        "description": "Bắt đầu ngày mới với 5 phút thiền mindfulness, giúp bạn tỉnh táo và sẵn sàng đón nhận mọi thứ",
        "category": "meditation",
        "content_type": "audio",
        "duration_minutes": 5,
        "content_data": {
            "audio_url": "/audio/meditation-5min.mp3",
            "transcript": "Hãy ngồi thoải mái và nhắm mắt lại..."
        },
        "is_premium": False
    },
    {
        "id": 3,
        "title": "Grounding 5-4-3-2-1",
        "description": "Kỹ thuật cực kỳ hiệu quả khi bạn cảm thấy lo âu, hoảng loạn hay overwhelmed - đưa bạn trở về với hiện tại",
        "category": "grounding",
        "content_type": "interactive",
        "duration_minutes": 3,
        "content_data": {
            "steps": [
                {"sense": "see", "count": 5, "prompt": "Nhìn và chỉ ra 5 thứ xung quanh bạn"},
                {"sense": "touch", "count": 4, "prompt": "Chạm vào 4 thứ và cảm nhận"},
                {"sense": "hear", "count": 3, "prompt": "Lắng nghe 3 âm thanh khác nhau"},
                {"sense": "smell", "count": 2, "prompt": "Ngửi và nhận biết 2 mùi hương"},
                {"sense": "taste", "count": 1, "prompt": "Nếm 1 thứ hoặc chú ý vị trong miệng"}
            ]
        },
        "is_premium": False
    },
    {
        "id": 4,
        "title": "Nhật ký biết ơn",
        "description": "Viết về những điều tốt đẹp trong ngày - cách đơn giản nhưng mạnh mẽ để cải thiện tâm trạng và hạnh phúc",
        "category": "journaling",
        "content_type": "text",
        "duration_minutes": 10,
        "content_data": {
            "prompts": [
                "Điều gì đã làm bạn mỉm cười hôm nay?",
                "Ai đã giúp đỡ hoặc động viên bạn gần đây?",
                "Bạn tự hào về điều gì ở bản thân?"
            ]
        },
        "is_premium": False
    },
    {
        "id": 5,
        "title": "CBT: Thách thức suy nghĩ tiêu cực",
        "description": "Học cách nhận diện và thay đổi những pattern suy nghĩ không lành mạnh - kỹ thuật từ liệu pháp CBT hiệu quả",
        "category": "cbt",
        "content_type": "interactive",
        "duration_minutes": 15,
        "content_data": {
            "steps": [
                {"title": "Nhận diện", "prompt": "Suy nghĩ tiêu cực nào đang ảnh hưởng đến bạn?"},
                {"title": "Bằng chứng ủng hộ", "prompt": "Có bằng chứng thực tế nào cho suy nghĩ này?"},
                {"title": "Bằng chứng phản bác", "prompt": "Có bằng chứng nào trái ngược không?"},
                {"title": "Suy nghĩ mới", "prompt": "Một cách nhìn cân bằng và thực tế hơn là gì?"}
            ]
        },
        "is_premium": False
    },
    {
        "id": 6,
        "title": "Thiền giấc ngủ sâu",
        "description": "Thiền hướng dẫn giúp bạn buông thả hoàn toàn và chìm vào giấc ngủ ngon - hoàn hảo cho những đêm mất ngủ",
        "category": "sleep",
        "content_type": "audio",
        "duration_minutes": 20,
        "content_data": {
            "audio_url": "/audio/sleep-meditation.mp3",
            "background": "nature"
        },
        "is_premium": True
    },
    {
        "id": 7,
        "title": "Âm thanh mưa rừng",
        "description": "Tiếng mưa tự nhiên giúp bạn tập trung học tập và làm việc hiệu quả - chặn tạp âm, tạo không gian yên bình",
        "category": "focus",
        "content_type": "audio",
        "duration_minutes": 60,
        "content_data": {
            "audio_url": "/audio/rain-sounds.mp3",
            "loop": True
        },
        "is_premium": False
    },
    {
        "id": 8,
        "title": "Box Breathing - Hơi thở hộp",
        "description": "Kỹ thuật thở được Navy SEALs sử dụng để giữ bình tĩnh trong tình huống áp lực cao - cực kỳ hiệu quả!",
        "category": "breathing",
        "content_type": "interactive",
        "duration_minutes": 4,
        "content_data": {
            "steps": [
                {"phase": "inhale", "duration": 4, "text": "Hít vào (4 giây)"},
                {"phase": "hold", "duration": 4, "text": "Giữ hơi (4 giây)"},
                {"phase": "exhale", "duration": 4, "text": "Thở ra (4 giây)"},
                {"phase": "hold", "duration": 4, "text": "Giữ hơi (4 giây)"}
            ],
            "cycles": 4
        },
        "is_premium": False
    },
    {
        "id": 9,
        "title": "Body Scan - Quét cơ thể",
        "description": "Bài thiền giúp bạn nhận thức từng phần cơ thể, giải phóng căng thẳng tích tụ - tuyệt vời cho cuối ngày",
        "category": "meditation",
        "content_type": "audio",
        "duration_minutes": 10,
        "content_data": {
            "audio_url": "/audio/body-scan.mp3"
        },
        "is_premium": False
    },
    {
        "id": 10,
        "title": "Journaling: Xử lý cảm xúc",
        "description": "Viết để hiểu và xử lý cảm xúc khó khăn - một cách lành mạnh để release những gì đang giam giữ trong lòng",
        "category": "journaling",
        "content_type": "text",
        "duration_minutes": 15,
        "content_data": {
            "prompts": [
                "Bạn đang cảm thấy thế nào ngay lúc này?",
                "Điều gì đã trigger cảm xúc này?",
                "Cơ thể bạn phản ứng như thế nào?",
                "Bạn cần gì để cảm thấy tốt hơn?"
            ]
        },
        "is_premium": False
    },
    {
        "id": 11,
        "title": "Progressive Muscle Relaxation",
        "description": "Thư giãn cơ tiến triển - kỹ thuật làm căng rồi thả lỏng từng nhóm cơ để giải tỏa stress toàn thân",
        "category": "meditation",
        "content_type": "audio",
        "duration_minutes": 12,
        "content_data": {
            "audio_url": "/audio/pmr.mp3"
        },
        "is_premium": False
    },
    {
        "id": 12,
        "title": "Âm thanh sóng biển",
        "description": "Tiếng sóng vỗ nhẹ nhàng - âm thanh thiên nhiên được yêu thích nhất, mang lại cảm giác bình yên sâu lắng",
        "category": "focus",
        "content_type": "audio",
        "duration_minutes": 60,
        "content_data": {
            "audio_url": "/audio/ocean-waves.mp3",
            "loop": True
        },
        "is_premium": True
    },
    {
        "id": 13,
        "title": "Hơi thở 2-3-4",
        "description": "Bài tập thở đơn giản dành cho người mới bắt đầu - dễ thực hiện và mang lại hiệu quả tức thì",
        "category": "breathing",
        "content_type": "interactive",
        "duration_minutes": 3,
        "content_data": {
            "steps": [
                {"phase": "inhale", "duration": 2, "text": "Hít vào nhẹ nhàng"},
                {"phase": "hold", "duration": 3, "text": "Giữ thoải mái"},
                {"phase": "exhale", "duration": 4, "text": "Thở ra từ từ"}
            ],
            "cycles": 6
        },
        "is_premium": False
    },
    {
        "id": 14,
        "title": "Journaling: Mục tiêu & Hành động",
        "description": "Viết về mục tiêu và lên kế hoạch cụ thể - biến ước mơ thành hành động thực tế từng bước một",
        "category": "journaling",
        "content_type": "text",
        "duration_minutes": 20,
        "content_data": {
            "prompts": [
                "Mục tiêu quan trọng nhất của bạn là gì?",
                "Tại sao mục tiêu này quan trọng với bạn?",
                "Bước đầu tiên bạn có thể làm ngay hôm nay?",
                "Điều gì có thể cản trở và bạn sẽ xử lý thế nào?"
            ]
        },
        "is_premium": False
    },
    {
        "id": 15,
        "title": "DBT: STOP Skill",
        "description": "Kỹ năng STOP từ DBT giúp bạn dừng lại và phản ứng khôn ngoan hơn trong tình huống khó khăn",
        "category": "cbt",
        "content_type": "interactive",
        "duration_minutes": 5,
        "content_data": {
            "steps": [
                {"title": "Stop", "prompt": "Dừng lại! Đừng phản ứng ngay lập tức"},
                {"title": "Take a step back", "prompt": "Lùi lại một bước. Hít thở sâu"},
                {"title": "Observe", "prompt": "Quan sát tình huống. Điều gì đang xảy ra?"},
                {"title": "Proceed mindfully", "prompt": "Hành động một cách có ý thức"}
            ]
        },
        "is_premium": False
    }
]


@router.get("/", response_model=List[ContentResponse])
async def get_all_content(category: str = None):
    """Get all content, optionally filtered by category."""
    content = SAMPLE_CONTENT
    if category:
        content = [c for c in content if c["category"] == category]
    return [ContentResponse(**c) for c in content]


@router.get("/categories")
async def get_categories():
    """Get available content categories."""
    return {
        "categories": [
            {"id": "breathing", "name": "Bài tập thở", "icon": "🌬️", "count": 3},
            {"id": "meditation", "name": "Thiền", "icon": "🧘", "count": 3},
            {"id": "grounding", "name": "Grounding", "icon": "🌿", "count": 1},
            {"id": "journaling", "name": "Journaling", "icon": "📝", "count": 3},
            {"id": "cbt", "name": "CBT/DBT", "icon": "🧠", "count": 2},
            {"id": "sleep", "name": "Giấc ngủ", "icon": "🌙", "count": 1},
            {"id": "focus", "name": "Tập trung", "icon": "🎯", "count": 2}
        ]
    }


@router.get("/{content_id}", response_model=ContentResponse)
async def get_content_detail(content_id: int):
    """Get specific content details."""
    content = next((c for c in SAMPLE_CONTENT if c["id"] == content_id), None)
    if not content:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Content not found")
    return ContentResponse(**content)


@router.get("/featured/daily")
async def get_featured_content():
    """Get featured content for today."""
    import random
    featured = random.sample(SAMPLE_CONTENT, min(3, len(SAMPLE_CONTENT)))
    return {
        "featured": [ContentResponse(**c) for c in featured],
        "message": "Gợi ý cho bạn hôm nay 💚"
    }
