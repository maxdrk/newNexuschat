from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from database import db

router = APIRouter(prefix="/avatar", tags=["avatar"])

class AvatarData(BaseModel):
    idUser: int
    avatar: str

@router.post('/newAvatar')
def new_avatar(data: AvatarData):
    conn = None
    try:
        conn = db.connexion("write")
        with conn.cursor() as cursor:
            cursor.execute(
                'INSERT INTO avatar (avatar, idUser) VALUES (%s, %s)',
                (data.avatar, data.idUser)
            )
        conn.commit()
        return {"message": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if conn: 
            conn.close()
    

@router.get('/getAvatar') 
def get_avatar(idUser: int = Query(..., description="L'ID de l'utilisateur")):
    conn = None
    try:
        conn = db.connexion("read")
        with conn.cursor() as cursor:
            cursor.execute(
                'SELECT avatar FROM avatar WHERE idUser = %s',
                [idUser]
            )
            avatar = cursor.fetchone()
        
        if not avatar:
            raise HTTPException(status_code=404, detail="Avatar introuvable")
            
        return avatar
    except HTTPException as http_e:
        raise http_e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if conn:
            conn.close()
  

@router.put('/setAvatar') 
def set_avatar(data: AvatarData):
    conn = None
    try:
        conn = db.connexion("write")
        with conn.cursor() as cursor:
            cursor.execute(
                'UPDATE avatar SET avatar = %s WHERE idUser = %s',
                (data.avatar, data.idUser)
            )
        conn.commit()
        return {"message": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if conn:
            conn.close()
