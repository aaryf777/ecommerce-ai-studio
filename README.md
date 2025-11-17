# ecommerce-ai-studio

Backend plan - 
——————————

1. Upload - 
    1. Token - JWT
    2. POST - Payloads - /upload
    3. Token validation
    4. Image validation
    5. Upload successful
2. Processing - 
    1. Token
    2. POST - /generate
    3. If image processing- just process the image - return
    4. If AI Model image generation- process the image + AI Model Image Generation
    5. If AI Model video generation- process the image + AI Model Video Generation (Nothing to implement, for scalability)
    6. Store in local DB
    7. Finally return images
3. Re-generation - (Reject flow, read sellers comment for prompt)
    1. POST - /generate
    2. Payload - 
        1. Image to be regenerated (image id)
        2. Seller description
4. Feedback - (Seller can approve all images, delete some, reject all)
    1. PATCH - /feedback
    2. Update DB for exact set of product
    3. Read from payload what is deleted and what all are accepted
5. DB - 
    1. PostgreSQL - Local
    2. 2 tables
        1. Products (product_id as foreign key)
            1. Id (PK) (Not null) UUID
            2. product_id (FK) (Not Null)  
            3. seller_id - NN
            4. seller_name - NN
            5. product_name - NN
            6. product_description 
            7. seller_sku - NN
            8. Price
            9. Category
            10. Tags
            11. Variants - size, colour, bodyTypes - JSONB
        2. Products images
            1. Id - PK NN UUID
            2. product_id - FK NN
            3. image_url
            4. is_accepted
            5. is_deleted
            6. is_regenarated
            7. regenerate_count
            8. is_ai_generated
            9. comment
            10. body_type
            11. Created_at
            12. updated_at


// Endpoints - 

/generate
{
    "flowTYpe": "generate",
    "productInfo": {
        "sellerId": "",
        "description": ""
    },
    "modelInfo": {
        "processingType": ["imagesProcessing", "imagesProcessingWithAIModel", "imagesProcessingWithAIVideo"],
        "bodyType": ["slim", "thick"]
    }
}

{
    "productInfo": {
        "sellerId": "",
        "description": ""
    },
    "modelInfo": {
        "processingType": ["imagesProcessing", "imagesProcessingWithAIModel", "imagesProcessingWithAIVideo"],
        "bodyType": ["slim", "thick"]
    },
    "flowTYpe": "regenerate",
    "images":{
        [
            {
                "imageId": 1231
                "sellerPromt": "akjsdhfjklsadf"
            },
            {
                "imageId": 1232
                "sellerPromt": "akjsdhfjklsadf"
            },
            {
                "imageId": 1233
                "sellerPromt": "akjsdhfjklsadf"
            }
        ]
    }
}

/accept
{
    "sellerAcceptedImages":[1231, 1232, 1233],
    "productInfo": {
        "sellerId": "",
        "description": ""
    }
}