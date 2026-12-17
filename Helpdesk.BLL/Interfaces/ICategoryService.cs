using Helpdesk.BLL.DTOs.Category;

namespace Helpdesk.BLL.Interfaces
{
    public interface ICategoryService
    {
        Task<IEnumerable<CategoryResponseDto>> GetAllAsync();

        Task<CategoryResponseDto?> GetByIdAsync(int id);

        Task<CategoryResponseDto> CreateAsync(
            CreateCategoryDto dto);

        Task<bool> UpdateAsync(
            int id, UpdateCategoryDto dto);

        Task<bool> DeleteAsync(int id);
    }
}